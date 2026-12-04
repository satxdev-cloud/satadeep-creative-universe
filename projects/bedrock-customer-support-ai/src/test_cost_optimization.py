import unittest

from cost_optimization import (
    analyze_query_complexity, calculate_response_limits, compress_prompt,
    estimate_inference_cost, estimate_tokens, prune_context, select_model_tier,
)


class CostOptimizationTests(unittest.TestCase):
    def test_model_specific_tokenizer_is_used(self):
        self.assertEqual(estimate_tokens("hello world", tokenizer=lambda text: text.split()), 2)

    def test_fallback_estimate_is_positive(self):
        self.assertGreater(estimate_tokens("hello world"), 0)

    def test_context_pruning_keeps_system_and_recent_turns(self):
        history = [
            {"role": "system", "content": "system"},
            {"role": "user", "content": "old question"},
            {"role": "assistant", "content": "old answer"},
            {"role": "user", "content": "latest"},
        ]
        result = prune_context(history, max_tokens=20, preserve_last_n_turns=1)
        self.assertEqual(result[0]["role"], "system")
        self.assertEqual(result[-1]["content"], "latest")
        self.assertEqual(sum(m["role"] == "system" for m in result), 1)

    def test_compression_removes_filler_without_truncating(self):
        original = "I would like to know how to fix this in order to continue."
        compressed = compress_prompt(original)
        self.assertIn("how to fix this to continue", compressed)
        self.assertLessEqual(len(compressed), len(original))

    def test_complexity_and_tier_routing(self):
        self.assertEqual(analyze_query_complexity("What is S3?"), "simple")
        self.assertEqual(analyze_query_complexity("Explain Lambda"), "medium")
        self.assertEqual(analyze_query_complexity("Design a system architecture"), "complex")
        self.assertEqual(select_model_tier("What is S3?"), "low")
        self.assertEqual(select_model_tier("Explain Lambda"), "standard")
        self.assertEqual(select_model_tier("Design a system"), "high")
        self.assertEqual(select_model_tier("What is S3?", "high"), "high")

    def test_response_limits_increase_with_complexity(self):
        simple = calculate_response_limits("What is S3?")
        complex_result = calculate_response_limits("Design a system architecture")
        self.assertLess(simple["max_tokens"], complex_result["max_tokens"])

    def test_cost_requires_configured_prices(self):
        self.assertIsNone(estimate_inference_cost(100, 50, None, None))
        self.assertAlmostEqual(estimate_inference_cost(1000, 500, 0.01, 0.02), 0.02)


if __name__ == "__main__":
    unittest.main()
