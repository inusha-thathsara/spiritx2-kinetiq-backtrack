from fastapi import APIRouter

router = APIRouter()


@router.get("/ping")
def ping():
    # IMPORTANT: Never expose ACWR, workload spikes, or private injury/gait flags here!
    return {"router": "scout", "status": "todo"}
