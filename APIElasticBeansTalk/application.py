"""
API de Cursos y Estudiantes — FastAPI sobre AWS Elastic Beanstalk.

Convención EB: el archivo se llama application.py. Como FastAPI es ASGI,
el Procfile lo sirve con Gunicorn + worker Uvicorn (ver Procfile).

10 endpoints:
  1. GET    /health                          Health check (usado por el ELB)
  2. GET    /estudiantes                     Listar estudiantes (filtro + paginación)
  3. POST   /estudiantes                     Crear estudiante
  4. GET    /estudiantes/{id}                Obtener estudiante
  5. PUT    /estudiantes/{id}                Actualizar estudiante
  6. DELETE /estudiantes/{id}                Eliminar estudiante
  7. GET    /cursos                          Listar cursos
  8. POST   /cursos                          Crear curso
  9. POST   /cursos/{id}/inscripciones       Inscribir estudiante a curso
 10. GET    /cursos/{id}/estudiantes         Roster del curso

Extra gratis de FastAPI: /docs (Swagger UI) y /openapi.json.
"""

from typing import Optional

from fastapi import FastAPI, HTTPException, Query, status
from pydantic import BaseModel, EmailStr, Field

app = FastAPI(
    title="API Cursos y Estudiantes",
    description="Lab de despliegue en AWS Elastic Beanstalk (FastAPI + Gunicorn/Uvicorn)",
    version="1.0.0",
)

# ---------------------------------------------------------------------------
# Modelos (Pydantic valida entrada/salida y genera el esquema OpenAPI)
# ---------------------------------------------------------------------------


class EstudianteIn(BaseModel):
    nombre: str = Field(min_length=1, max_length=100, examples=["Ada Lovelace"])
    email: EmailStr = Field(examples=["ada@ejemplo.com"])
    carrera: str = Field(min_length=1, max_length=100, examples=["Computación"])
    semestre: int = Field(ge=1, le=12, examples=[3])


class Estudiante(EstudianteIn):
    id: int


class CursoIn(BaseModel):
    nombre: str = Field(min_length=1, max_length=100, examples=["Cloud Computing"])
    creditos: int = Field(ge=1, le=10, examples=[4])
    cupo: int = Field(ge=1, le=500, examples=[30])


class Curso(CursoIn):
    id: int
    inscritos: int = 0


class InscripcionIn(BaseModel):
    estudiante_id: int


# ---------------------------------------------------------------------------
# "Base de datos" en memoria.
# OJO (lección de EB): con Auto Scaling >1 instancia cada servidor tendría su
# propia copia de estos dicts. En producción esto va a RDS o DynamoDB.
# ---------------------------------------------------------------------------

estudiantes: dict[int, Estudiante] = {}
cursos: dict[int, Curso] = {}
inscripciones: dict[int, set[int]] = {}  # curso_id -> {estudiante_id, ...}
_seq = {"estudiante": 0, "curso": 0}


def _next_id(kind: str) -> int:
    _seq[kind] += 1
    return _seq[kind]


def _seed() -> None:
    for e in [
        EstudianteIn(nombre="Ada Lovelace", email="ada@ejemplo.com", carrera="Computación", semestre=3),
        EstudianteIn(nombre="Alan Turing", email="alan@ejemplo.com", carrera="Matemáticas", semestre=5),
        EstudianteIn(nombre="Grace Hopper", email="grace@ejemplo.com", carrera="Computación", semestre=7),
    ]:
        eid = _next_id("estudiante")
        estudiantes[eid] = Estudiante(id=eid, **e.model_dump())
    for c in [
        CursoIn(nombre="Cloud Computing con AWS", creditos=4, cupo=30),
        CursoIn(nombre="Estructuras de Datos", creditos=5, cupo=25),
    ]:
        cid = _next_id("curso")
        cursos[cid] = Curso(id=cid, **c.model_dump())
        inscripciones[cid] = set()


_seed()

# ---------------------------------------------------------------------------
# 1. Health check — el ELB de Elastic Beanstalk consulta esta ruta
# ---------------------------------------------------------------------------


@app.get("/health", tags=["Sistema"])
def health() -> dict:
    return {"status": "ok", "servicio": "api-cursos", "version": app.version}


# ---------------------------------------------------------------------------
# Estudiantes (2-6)
# ---------------------------------------------------------------------------


@app.get("/estudiantes", response_model=list[Estudiante], tags=["Estudiantes"])
def listar_estudiantes(
    carrera: Optional[str] = Query(None, description="Filtrar por carrera"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
) -> list[Estudiante]:
    datos = list(estudiantes.values())
    if carrera:
        datos = [e for e in datos if e.carrera.lower() == carrera.lower()]
    return datos[offset : offset + limit]


@app.post(
    "/estudiantes",
    response_model=Estudiante,
    status_code=status.HTTP_201_CREATED,
    tags=["Estudiantes"],
)
def crear_estudiante(datos: EstudianteIn) -> Estudiante:
    if any(e.email == datos.email for e in estudiantes.values()):
        raise HTTPException(status.HTTP_409_CONFLICT, "Ya existe un estudiante con ese email")
    eid = _next_id("estudiante")
    estudiantes[eid] = Estudiante(id=eid, **datos.model_dump())
    return estudiantes[eid]


@app.get("/estudiantes/{estudiante_id}", response_model=Estudiante, tags=["Estudiantes"])
def obtener_estudiante(estudiante_id: int) -> Estudiante:
    if estudiante_id not in estudiantes:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Estudiante no encontrado")
    return estudiantes[estudiante_id]


@app.put("/estudiantes/{estudiante_id}", response_model=Estudiante, tags=["Estudiantes"])
def actualizar_estudiante(estudiante_id: int, datos: EstudianteIn) -> Estudiante:
    if estudiante_id not in estudiantes:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Estudiante no encontrado")
    if any(e.email == datos.email and e.id != estudiante_id for e in estudiantes.values()):
        raise HTTPException(status.HTTP_409_CONFLICT, "Ese email pertenece a otro estudiante")
    estudiantes[estudiante_id] = Estudiante(id=estudiante_id, **datos.model_dump())
    return estudiantes[estudiante_id]


@app.delete(
    "/estudiantes/{estudiante_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Estudiantes"],
)
def eliminar_estudiante(estudiante_id: int) -> None:
    if estudiante_id not in estudiantes:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Estudiante no encontrado")
    del estudiantes[estudiante_id]
    for cid, ids in inscripciones.items():  # limpiar sus inscripciones
        if estudiante_id in ids:
            ids.discard(estudiante_id)
            cursos[cid].inscritos = len(ids)


# ---------------------------------------------------------------------------
# Cursos e inscripciones (7-10)
# ---------------------------------------------------------------------------


@app.get("/cursos", response_model=list[Curso], tags=["Cursos"])
def listar_cursos() -> list[Curso]:
    return list(cursos.values())


@app.post("/cursos", response_model=Curso, status_code=status.HTTP_201_CREATED, tags=["Cursos"])
def crear_curso(datos: CursoIn) -> Curso:
    cid = _next_id("curso")
    cursos[cid] = Curso(id=cid, **datos.model_dump())
    inscripciones[cid] = set()
    return cursos[cid]


@app.post("/cursos/{curso_id}/inscripciones", response_model=Curso, status_code=status.HTTP_201_CREATED, tags=["Cursos"])
def inscribir_estudiante(curso_id: int, datos: InscripcionIn) -> Curso:
    if curso_id not in cursos:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Curso no encontrado")
    if datos.estudiante_id not in estudiantes:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Estudiante no encontrado")
    ids = inscripciones[curso_id]
    if datos.estudiante_id in ids:
        raise HTTPException(status.HTTP_409_CONFLICT, "El estudiante ya está inscrito")
    if len(ids) >= cursos[curso_id].cupo:
        raise HTTPException(status.HTTP_409_CONFLICT, "Curso sin cupo disponible")
    ids.add(datos.estudiante_id)
    cursos[curso_id].inscritos = len(ids)
    return cursos[curso_id]


@app.get("/cursos/{curso_id}/estudiantes", response_model=list[Estudiante], tags=["Cursos"])
def roster_del_curso(curso_id: int) -> list[Estudiante]:
    if curso_id not in cursos:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Curso no encontrado")
    return [estudiantes[eid] for eid in sorted(inscripciones[curso_id]) if eid in estudiantes]
