# Bedrock Customer Support AI

AWS SAM starter project for the AWS Exam Prep Lesson 6 bonus assignment.

## Architecture

API Gateway -> AWS Lambda request handler -> query preprocessing -> DynamoDB FAQ cache -> optional Amazon Bedrock Knowledge Base retrieval -> latency/quality-based Amazon Bedrock model selection -> response.

A separate Lambda Function URL is configured for response streaming. A bounded parallel workflow endpoint is also included.

## Features

- Amazon Bedrock Converse API for response generation
- Token-efficiency utilities: approximate token estimation with tokenizer injection, context pruning, safe prompt compression, and response-size controls
- Automatic complexity-based routing across low-cost, standard, and high-capability model tiers
- Optional inference-cost estimation when current model prices are configured
- Bedrock streaming responses using `converse_stream`
- DynamoDB FAQ response cache with TTL
- Fast, standard, and high-quality model tiers
- Optional Bedrock Knowledge Base retrieval (RAG)
- Parallel processing for up to five independent workflow steps
- CloudWatch operational metrics, request metrics, and a provisioned observability dashboard
- AWS X-Ray active tracing and reusable business-impact/satisfaction metrics
- AWS SAM template for API Gateway, Lambda, DynamoDB, and streaming Function URL

## Project structure

```text
bedrock-customer-support-ai/
├── events/
│   └── chat.json
├── src/
│   ├── app.py
│   └── requirements.txt
├── template.yaml
└── README.md
```

## Prerequisites

- AWS account with permission to create Lambda, API Gateway, DynamoDB, IAM, and CloudFormation resources
- AWS CLI and AWS SAM CLI configured
- Python 3.12
- Access enabled for the selected foundation models in Amazon Bedrock
- A supported AWS Region where the selected models are available

## Deploy

From this project directory:

```bash
sam build
sam deploy --guided
```

Review the generated changeset and deploy only after confirming the resources and IAM permissions. The default model IDs are:

- Fast: `amazon.nova-micro-v1:0`
- Standard: `amazon.nova-lite-v1:0`
- High quality: `amazon.nova-pro-v1:0`

The stack outputs the API base URL, streaming Function URL, and DynamoDB cache table name. Append `/chat` to the API base URL.

## Test the JSON endpoint

```bash
curl -X POST "$API_URL/chat" \
  -H "content-type: application/json" \
  -d '{"query":"What is Amazon S3?","latency":"low"}'
```

The `latency` field is optional. Omit it (or set it to `auto`) to route simple questions to the low-cost model, medium questions to the standard model, and complex questions to the high-capability model. Set `low`, `standard`, or `high` to request a specific tier. Response token limits are also adjusted by query complexity.\n\nRun the local unit tests from the `src` directory with `python -m unittest test_cost_optimization.py`. Token estimates use a rough fallback unless a model-specific tokenizer is supplied; do not treat estimates as exact billing counts. Configure current per-model token prices before using cost estimates.\n\nFor streaming, send the same JSON body to the IAM-authenticated Function URL using an AWS SigV4-capable client such as `awscurl`.

## Optional Knowledge Base

Create and sync an Amazon Bedrock Knowledge Base, then provide its ID as the `KnowledgeBaseId` parameter during deployment. Without this parameter, the assistant operates without retrieved business-specific context.

## Parallel workflow example

```json
{
  "workflow": [
    {"step_id":"summary","prompt":"Summarize Amazon S3","latency":"low"},
    {"step_id":"security","prompt":"List S3 security best practices","latency":"standard"}
  ]
}
```

Send this JSON to `POST /chat`. The Lambda runs independent steps concurrently and returns an individual result for each step.

## Monitoring

The function writes CloudWatch Embedded Metric Format records in the `CustomerSupportAI` namespace. Review Lambda logs and CloudWatch metrics after deployment.

## Security and production-readiness notes

This is an educational starter implementation, not a deployed or production-certified service. Before exposing it to customers:

- Add customer authentication and authorization
- Restrict CORS to trusted origins and configure throttling/WAF
- Scope IAM permissions to the required model and Knowledge Base resources
- Add Bedrock Guardrails, PII handling, request tracing, alarms, and budget controls
- Add integration tests, retries, and graceful streaming error handling
- Cache only stable FAQ answers; do not cache user-specific or transactional responses without including identity and relevant context in the cache key
- Validate streaming Function URL behavior in the target AWS Region and client

No AWS resources are created by publishing this source code to GitHub. Deployment and testing must be performed in the project owner's AWS account.
