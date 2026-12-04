# Task 4.3 — GenAI Monitoring & Observability

This module adds monitoring for the Bedrock Customer Support starter.

## Included
- Operational metrics: request count, errors, tokens, and latency in CloudWatch.
- Performance tracing: X-Ray subsegments for application and Bedrock operations.
- Business impact: satisfaction ratings, feedback volume, and custom KPIs.
- Privacy-aware telemetry: request/conversation IDs are not metric dimensions; feedback logging is opt-in.

## Integration
Import from `src/observability.py`:

```python
from observability import GenAIMetricsPublisher, GenAIPerformanceTracer, BusinessImpactTracker, trace_request
metrics = GenAIMetricsPublisher()
business = BusinessImpactTracker()
tracer = GenAIPerformanceTracer()
@trace_request
def process_request(request_id, model_id, prompt):
    # Invoke the Bedrock model here.
    ...
metrics.track_request('lambda-request-id', 'amazon.nova-lite-v1:0', 120, 240, 845.2)
business.track_user_satisfaction('conversation-id', 5, metadata={'Channel':'web','Intent':'order_status'})
business.track_business_metrics('ResolvedWithoutAgent', 1, {'Channel':'web'})
```

Set `XRAY_TRACING=true`. Lambda Active tracing and X-Ray write permissions are enabled in the SAM template.

## Deploy and view
From the project root run `sam build` and `sam deploy --guided`. Open CloudWatch → Dashboards → `GenAI-Customer-Support-Observability`. Generate traffic; metrics may take a few minutes to appear. Open X-Ray → Traces to inspect sampled requests.

## Suggested alarms
- Lambda Errors greater than zero over five minutes
- Lambda Duration p95 above your service objective
- Bedrock throttles/errors
- Application ErrorCount greater than zero
- Average UserSatisfactionRating below your chosen threshold

## Notes
CloudWatch custom metrics and X-Ray traces may incur charges. Review sampling and dimensions before production. Feedback logging is opt-in; the application owner is responsible for consent, redaction, retention, and access control. QuickSight is an optional BI layer requiring a governed data source (for example, S3/Athena); it is not provisioned by this starter stack.