"""CloudWatch metrics, AWS X-Ray tracing, and business-impact telemetry."""
from __future__ import annotations
import json, logging, os, time, uuid
from datetime import datetime, timezone
from functools import wraps
from typing import Any, Callable
import boto3
from botocore.exceptions import BotoCoreError, ClientError
logger = logging.getLogger(__name__); logger.setLevel(logging.INFO)
_CW = boto3.client("cloudwatch")
_XRAY_ENABLED = os.getenv("XRAY_TRACING", "true").lower() == "true"
try:
    from aws_xray_sdk.core import xray_recorder, patch_all
    patch_all()
    xray_recorder.configure(service=os.getenv("XRAY_SERVICE_NAME", "GenAICustomerSupport"), sampling=True, context_missing="LOG_ERROR")
except ImportError:
    xray_recorder = None
    logger.warning("aws-xray-sdk missing; tracing disabled")

class GenAIMetricsPublisher:
    def __init__(self, namespace="GenAICustomerSupport", client=None):
        self.cloudwatch = client or _CW; self.namespace = namespace

    def publish_operational_metrics(self, metrics_data: dict[str, Any]) -> bool:
        dims = [{"Name": str(k), "Value": str(v)[:250]} for k, v in metrics_data.get("dimensions", {}).items() if v is not None][:10]
        points = []; now = datetime.now(timezone.utc)
        for name, value in metrics_data.items():
            if name == "dimensions" or name.endswith("_unit") or not isinstance(value, (int, float)) or isinstance(value, bool): continue
            points.append({"MetricName": str(name)[:255], "Dimensions": dims, "Value": float(value), "Unit": metrics_data.get(name + "_unit", "None"), "Timestamp": now})
        try:
            for i in range(0, len(points), 20): self.cloudwatch.put_metric_data(Namespace=self.namespace, MetricData=points[i:i+20])
            return True
        except (ClientError, BotoCoreError, ValueError):
            logger.exception("CloudWatch operational metric publication failed"); return False

    def track_request(self, request_id, model_id, prompt_tokens, completion_tokens, latency_ms, error_occurred=False):
        # Request IDs belong in logs/traces, not metric dimensions (high cardinality).
        dims = [{"Name":"ModelId", "Value":str(model_id)[:250]}]; now = datetime.now(timezone.utc)
        values = [("Latency",latency_ms,"Milliseconds"),("RequestCount",1,"Count"),("ErrorCount",int(bool(error_occurred)),"Count")]
        if prompt_tokens is not None and completion_tokens is not None:
            values.extend([("PromptTokens",prompt_tokens,"Count"),("CompletionTokens",completion_tokens,"Count"),("TotalTokens",prompt_tokens+completion_tokens,"Count")])
        points = [{"MetricName":n,"Dimensions":dims,"Value":float(v),"Unit":u,"Timestamp":now} for n,v,u in values]
        try:
            self.cloudwatch.put_metric_data(Namespace=self.namespace, MetricData=points)
            logger.info(json.dumps({"event":"genai_request_metrics","request_id":request_id,"model_id":model_id,"latency_ms":latency_ms,"error":bool(error_occurred)}))
            return True
        except (ClientError, BotoCoreError, ValueError):
            logger.exception("CloudWatch request metric publication failed"); return False

def trace_request(func: Callable) -> Callable:
    @wraps(func)
    def wrapper(*args, **kwargs):
        if not _XRAY_ENABLED or xray_recorder is None: return func(*args, **kwargs)
        started=time.perf_counter(); sub=None
        try:
            sub=xray_recorder.begin_subsegment(func.__name__)
            if sub:
                sub.put_annotation("operation",func.__name__)
                if kwargs.get("model_id"): sub.put_annotation("model_id",str(kwargs["model_id"])[:250])
            result=func(*args,**kwargs)
            if sub: sub.put_metadata("execution_time_ms",round((time.perf_counter()-started)*1000,2))
            return result
        except Exception as exc:
            if sub: sub.add_exception(exc,stack=True)
            raise
        finally:
            if sub: xray_recorder.end_subsegment()
    return wrapper

class GenAIPerformanceTracer:
    def trace_bedrock_request(self, model_id, latency_ms, metadata=None):
        if not _XRAY_ENABLED or xray_recorder is None: return
        sub=xray_recorder.begin_subsegment("bedrock_model_invocation")
        if not sub: return
        try:
            sub.put_annotation("model_id",str(model_id)[:250]); sub.put_annotation("latency_ms",float(latency_ms))
            if metadata: sub.put_metadata("request_metrics",{str(k)[:64]:v for k,v in metadata.items() if isinstance(v,(str,int,float,bool))})
        finally: xray_recorder.end_subsegment()

class BusinessImpactTracker:
    ALLOWED_DIMS={"Channel","Intent","Locale","ModelTier"}
    def __init__(self, namespace="GenAIBusinessImpact", client=None):
        self.cloudwatch=client or _CW; self.namespace=namespace

    def track_user_satisfaction(self, conversation_id, rating, feedback=None, metadata=None, log_feedback=False):
        if not isinstance(rating,int) or isinstance(rating,bool) or not 1 <= rating <= 5: return False
        dims=[{"Name":k,"Value":str(v)[:250]} for k,v in (metadata or {}).items() if k in self.ALLOWED_DIMS and v is not None]
        now=datetime.now(timezone.utc)
        points=[{"MetricName":"UserSatisfactionRating","Dimensions":dims,"Value":float(rating),"Unit":"None","Timestamp":now},{"MetricName":"FeedbackCount","Dimensions":dims,"Value":1,"Unit":"Count","Timestamp":now}]
        try:
            self.cloudwatch.put_metric_data(Namespace=self.namespace,MetricData=points)
            if feedback and log_feedback:
                # Caller must obtain consent and redact PII before opting into feedback logging.
                logging.getLogger("genai.business_feedback").info(json.dumps({"event":"customer_feedback","feedback_id":str(uuid.uuid4()),"conversation_id":str(conversation_id)[:128],"rating":rating,"feedback":str(feedback)[:1000],"metadata":{k:v for k,v in (metadata or {}).items() if k in self.ALLOWED_DIMS}},ensure_ascii=False))
            return True
        except (ClientError,BotoCoreError,ValueError):
            logger.exception("Business impact metric publication failed"); return False

    def track_business_metrics(self, metric_name, value, dimensions=None):
        dims=[{"Name":str(k)[:255],"Value":str(v)[:250]} for k,v in (dimensions or {}).items()][:10]
        try:
            self.cloudwatch.put_metric_data(Namespace=self.namespace,MetricData=[{"MetricName":str(metric_name)[:255],"Dimensions":dims,"Value":float(value),"Unit":"None","Timestamp":datetime.now(timezone.utc)}])
            return True
        except (ClientError,BotoCoreError,TypeError,ValueError):
            logger.exception("Business metric publication failed"); return False

def lambda_request_id(context): return getattr(context,"aws_request_id","unknown")
