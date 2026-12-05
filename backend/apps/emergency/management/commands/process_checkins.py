import time

from django.core.management.base import BaseCommand

from apps.emergency.services import process_due_checkins


class Command(BaseCommand):
    help = (
        "Alert trusted contacts for missed safety check-ins. "
        "Run every minute (cron / Task Scheduler), or keep it running with --loop."
    )

    def add_arguments(self, parser):
        parser.add_argument("--loop", action="store_true", help="Keep running and check every --interval seconds.")
        parser.add_argument("--interval", type=int, default=30, help="Seconds between checks with --loop (default 30).")

    def handle(self, *args, **options):
        while True:
            sent = process_due_checkins()
            if sent or not options["loop"]:
                self.stdout.write(f"Alerts sent: {sent}")
            if not options["loop"]:
                break
            time.sleep(max(5, options["interval"]))
