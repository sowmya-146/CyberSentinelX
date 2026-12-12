from app.models import Activity


def log_activity(
    db,
    activity: str,
    performed_by: str,
    module: str,
):

    new_activity = Activity(
        activity=activity,
        performed_by=performed_by,
        module=module,
    )

    db.add(new_activity)
    db.commit()
    db.refresh(new_activity)

    return new_activity