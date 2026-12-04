import base64
import hashlib
import json
import logging
import os
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone

import boto3
from botocore.exceptions import ClientError
from observability import GenAIMetricsPublisher, trace_request
from cost_optimization import (analyze_query_complexity, calculate_response_limits, compress_prompt)

metrics_publisher = GenAIMetricsPublisher()

log = logging.getLogger()
log.setLevel(logging.INFO)

region = os.getenv("AWS_REGION")
bedrock = boto3.client("bedrock-runtime", region_name=region)
agent = boto3.client("bedrock-agent-runtime", region_name=region)
table_name = os.getenv("CACHE_TABLE")
table = boto3.resource("dynamodb", region_name=region).Table(table_name) if table_name else None
kb_id = os.getenv("KNOWLEDGE_BASE_ID", "").strip()

models = {
    "low": os.getenv("FAST_MODEL_ID", "amazon.nova-micro-v1:0"),
    "standard": os.getenv("STANDARD_MODEL_ID", "amazon.nova-lite-v1:0"),
    "high": os.getenv("QUALITY_MODEL_ID", "amazon.nova-pro-v1:0"),
}


def clean_query(query):
    query = " ".join((query or "").strip().split())
    if not query:
        raise ValueError("query is required")
    if len(query) > 12000:
        raise ValueError("query must be 12000 characters or fewer")
    return query


def digest(query):
    return hashlib.sha256(" ".join(query.casefold().split()).encode()).hexdigest()


def cache_get(query):
    if not table:
        return None
    try:
        item = table.get_item(Key={"query_hash": digest(query)}).get("Item")
        if item and int(item.get("expires_at", 0)) > int(time.time()):
            return item
    except ClientError:
        log.exception("cache read failed")
    return None


def cache_put(query, answer, model_id):
    if not table:
        return
    now = int(time.time())
    ttl = int(os.getenv("CACHE_TTL_DAYS", "7"))
    try:
        table.put_item(Item={
            "query_hash": digest(query),
            "query": query[:1000],
            "response": answer,
            "model_id": model_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "expires_at": now + ttl * 86400,
        })
    except ClientError:
        log.exception("cache write failed")


def choose_model(query, latency="auto"):
    requested = (latency or "auto").lower()
    if requested == "auto":
        complexity = analyze_query_complexity(query)
        tier = {"simple": "low", "medium": "standard", "complex": "high"}[complexity]
    else:
        tier = requested if requested in models else "standard"
    limits = calculate_response_limits(query)
    return models[tier], limits["max_tokens"], limits["temperature"]


def retrieve_context(query):
    if not kb_id:
        return ""
    try:
        result = agent.retrieve(
            knowledgeBaseId=kb_id,
            retrievalQuery={"text": query},
            retrievalConfiguration={
                "vectorSearchConfiguration": {"numberOfResults": 4}
            },
        )
        return "\n\n".join(
            item.get("content", {}).get("text", "")
            for item in result.get("retrievalResults", [])
        )
    except ClientError:
        log.exception("knowledge base retrieval failed")
        return ""


def make_prompt(query, context):
    instruction = (
        "You are a helpful customer support assistant. Be accurate and concise. "
        "If unsure, say so; never invent policies or account details."
    )
    if context:
        instruction += (
            "\nUse this knowledge-base context and say when it is insufficient:\n"
            + context
        )
    return compress_prompt(instruction + "\n\nCustomer question: " + query)


def invoke(prompt, model_id, tokens, temperature):
    result = bedrock.converse(
        modelId=model_id,
        messages=[{"role": "user", "content": [{"text": prompt}]}],
        inferenceConfig={"maxTokens": tokens, "temperature": temperature},
    )
    return "".join(
        part.get("text", "")
        for part in result.get("output", {}).get("message", {}).get("content", [])
    ).strip()


def emit_metrics(elapsed_ms, cache_hit, status, model_id):
    log.info(json.dumps({
        "_aws": {
            "Timestamp": int(time.time() * 1000),
            "CloudWatchMetrics": [{
                "Namespace": "CustomerSupportAI",
                "Dimensions": [["Status", "ModelId"]],
                "Metrics": [
                    {"Name": "LatencyMs", "Unit": "Milliseconds"},
                    {"Name": "CacheHit", "Unit": "Count"},
                    {"Name": "Requests", "Unit": "Count"},
                ],
            }],
        },
        "Status": status,
        "ModelId": model_id,
        "LatencyMs": round(elapsed_ms, 2),
        "CacheHit": int(cache_hit),
        "Requests": 1,
    }))


def answer(query, latency="standard"):
    started = time.perf_counter()
    query = clean_query(query)
    cached = cache_get(query)
    if cached:
        elapsed = (time.perf_counter() - started) * 1000
        model_id = cached.get("model_id", "cache")
        emit_metrics(elapsed, True, "success", model_id)
        return {
            "answer": cached["response"],
            "model_id": model_id,
            "cached": True,
            "latency_ms": round(elapsed, 2),
        }

    model_id, tokens, temperature = choose_model(query, latency)
    context = retrieve_context(query)
    try:
        response_text = invoke(make_prompt(query, context), model_id, tokens, temperature)
        cache_put(query, response_text, model_id)
        elapsed = (time.perf_counter() - started) * 1000
        emit_metrics(elapsed, False, "success", model_id)
        return {
            "answer": response_text,
            "model_id": model_id,
            "cached": False,
            "knowledge_base_used": bool(context),
            "latency_ms": round(elapsed, 2),
        }
    except Exception:
        elapsed = (time.perf_counter() - started) * 1000
        emit_metrics(elapsed, False, "error", model_id)
        log.exception("generation failed")
        raise


def run_workflow(steps):
    if not isinstance(steps, list) or not steps or len(steps) > 5:
        raise ValueError("workflow must contain between 1 and 5 steps")

    def run_one(step):
        started = time.perf_counter()
        query = clean_query(step.get("prompt", ""))
        model_id, tokens, temperature = choose_model(
            query, step.get("latency", "standard")
        )
        context = retrieve_context(query)
        response_text = invoke(
            make_prompt(query, context), model_id, tokens, temperature
        )
        return {
            "step_id": step.get("step_id"),
            "status": "success",
            "response": response_text,
            "model_id": model_id,
            "elapsed_ms": round((time.perf_counter() - started) * 1000, 2),
        }

    results = []
    with ThreadPoolExecutor(max_workers=min(5, len(steps))) as pool:
        futures = {pool.submit(run_one, step): step for step in steps}
        for future in as_completed(futures):
            try:
                results.append(future.result())
            except Exception as exc:
                results.append({
                    "step_id": futures[future].get("step_id"),
                    "status": "error",
                    "error": str(exc),
                })
    return {"results": results}


def http_response(status_code, data):
    return {
        "statusCode": status_code,
        "headers": {
            "content-type": "application/json",
            "access-control-allow-origin": "*",
        },
        "body": json.dumps(data, ensure_ascii=False),
    }


def parse_event_body(event):
    raw = event.get("body") or "{}"
    if event.get("isBase64Encoded"):
        raw = base64.b64decode(raw).decode("utf-8")
    return json.loads(raw) if isinstance(raw, str) else raw


@trace_request
def handler(event, context):
    try:
        data = parse_event_body(event)
        if "workflow" in data:
            return http_response(200, run_workflow(data["workflow"]))
        result = answer(data.get("query", ""), data.get("latency", "auto"))
        metrics_publisher.track_request(
            request_id=getattr(context, "aws_request_id", "unknown"),
            model_id=result.get("model_id", "unknown"),
            prompt_tokens=None,
            completion_tokens=None,
            latency_ms=result.get("latency_ms", 0),
            error_occurred=False,
        )
        return http_response(200, result)
    except ValueError as exc:
        return http_response(400, {"error": str(exc)})
    except Exception:
        metrics_publisher.track_request(
            request_id=getattr(context, "aws_request_id", "unknown"),
            model_id="unknown", prompt_tokens=None, completion_tokens=None,
            latency_ms=0, error_occurred=True,
        )
        log.exception("request failed")
        return http_response(
            502,
            {"error": "Unable to generate a response; check CloudWatch logs"},
        )


# Lambda response-streaming handler for a Function URL configured with RESPONSE_STREAM.
try:
    import awslambda

    @awslambda.streamify_response
    def streaming_handler(event, response_stream, context):
        try:
            data = parse_event_body(event)
            query = clean_query(data.get("query", ""))
            cached = cache_get(query)
            if cached:
                response_stream.write((
                    json.dumps({"type": "token", "text": cached["response"]}) + "\n"
                ).encode("utf-8"))
                model_id = cached.get("model_id", "cache")
                cache_hit = True
            else:
                model_id, tokens, temperature = choose_model(
                    query, data.get("latency", "standard")
                )
                prompt = make_prompt(query, retrieve_context(query))
                result = bedrock.converse_stream(
                    modelId=model_id,
                    messages=[{"role": "user", "content": [{"text": prompt}]}],
                    inferenceConfig={
                        "maxTokens": tokens,
                        "temperature": temperature,
                    },
                )
                collected = []
                for event_part in result.get("stream", []):
                    token = (
                        event_part.get("contentBlockDelta", {})
                        .get("delta", {})
                        .get("text", "")
                    )
                    if token:
                        collected.append(token)
                        response_stream.write((
                            json.dumps({"type": "token", "text": token}) + "\n"
                        ).encode("utf-8"))
                cache_put(query, "".join(collected), model_id)
                cache_hit = False

            response_stream.write((
                json.dumps({
                    "type": "done",
                    "model_id": model_id,
                    "cached": cache_hit,
                }) + "\n"
            ).encode("utf-8"))
        except Exception as exc:
            log.exception("streaming failed")
            response_stream.write((
                json.dumps({"type": "error", "message": str(exc)}) + "\n"
            ).encode("utf-8"))

except ImportError:
    # Local fallback so the module can still be imported outside Lambda.
    def streaming_handler(event, response_stream, context):
        response_stream.write(handler(event, context)["body"].encode("utf-8"))
