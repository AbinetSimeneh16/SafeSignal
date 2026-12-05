from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("users", "0001_initial"),
    ]

    operations = [
        migrations.AlterField(
            model_name="user",
            name="preferred_language",
            field=models.CharField(
                choices=[("en", "English"), ("am", "Amharic"), ("om", "Afaan Oromoo"), ("ti", "Tigrinya")],
                default="en",
                max_length=10,
            ),
        ),
    ]
