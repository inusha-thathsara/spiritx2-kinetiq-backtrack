from fastapi import APIRouter

router = APIRouter()


@router.get("/ping")
def ping():
    return {"router": "form_checks", "status": "todo"}
