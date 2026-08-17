from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.models import Resource
from app.schemas.schemas import ResourceOut

router = APIRouter()


@router.get("/resources", response_model=list[ResourceOut])
def list_resources(
    db: Session = Depends(get_db),
    type: str | None = None,
    region: str | None = None,
    status: str | None = None,
    environment: str | None = None,
    resource_group: str | None = None,
    search: str | None = Query(default=None),
):
    q = db.query(Resource)
    if type:
        q = q.filter(Resource.type == type)
    if region:
        q = q.filter(Resource.region == region)
    if status:
        q = q.filter(Resource.status == status)
    if environment:
        q = q.filter(Resource.environment == environment)
    if resource_group:
        q = q.filter(Resource.resource_group == resource_group)
    if search:
        q = q.filter(Resource.name.ilike(f"%{search}%"))
    return q.order_by(Resource.name).all()


@router.get("/resources/{resource_id}", response_model=ResourceOut)
def get_resource(resource_id: str, db: Session = Depends(get_db)):
    r = db.query(Resource).filter(Resource.id == resource_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Resource not found")
    return r
