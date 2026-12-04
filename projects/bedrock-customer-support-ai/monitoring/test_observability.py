import unittest
from unittest.mock import MagicMock
from src.observability import GenAIMetricsPublisher, BusinessImpactTracker
class MonitoringTests(unittest.TestCase):
 def test_metrics_are_batched(self):
  client=MagicMock(); p=GenAIMetricsPublisher(client=client)
  self.assertTrue(p.publish_operational_metrics({f'M{i}':i for i in range(25)}))
  self.assertEqual(client.put_metric_data.call_count,2)
 def test_request_id_not_metric_dimension(self):
  client=MagicMock(); p=GenAIMetricsPublisher(client=client)
  self.assertTrue(p.track_request('private-id','test-model',10,20,120.0))
  dims=client.put_metric_data.call_args.kwargs['MetricData'][0]['Dimensions']
  self.assertNotIn('RequestId',[d['Name'] for d in dims])
 def test_invalid_rating_rejected(self):
  client=MagicMock(); b=BusinessImpactTracker(client=client)
  self.assertFalse(b.track_user_satisfaction('c1',6)); client.put_metric_data.assert_not_called()
 def test_satisfaction_uses_low_cardinality_dimensions(self):
  client=MagicMock(); b=BusinessImpactTracker(client=client)
  self.assertTrue(b.track_user_satisfaction('c1',5,metadata={'Channel':'web','random':'x'}))
  dims=client.put_metric_data.call_args.kwargs['MetricData'][0]['Dimensions']
  self.assertEqual(dims,[{'Name':'Channel','Value':'web'}])
if __name__=='__main__': unittest.main()
