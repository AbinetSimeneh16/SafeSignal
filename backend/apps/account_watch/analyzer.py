"""Kept for backwards compatibility: the checker now lives in apps.moderation.analyzer."""
from apps.moderation.analyzer import CATEGORY_WEIGHTS, analyze_message, level_for_score  # noqa: F401
