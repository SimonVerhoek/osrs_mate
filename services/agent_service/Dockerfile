FROM python:3.13.5-slim

ENV PYTHONPATH=/src/app
ENV POETRY_VERSION=2.2.1
ENV POETRY_VIRTUALENVS_CREATE=false

# Install Poetry
RUN pip install "poetry==$POETRY_VERSION"

# Create app dir and copy files
WORKDIR /src
COPY pyproject.toml poetry.lock* /src/
RUN poetry install --no-interaction --no-ansi --no-root

COPY ./app /src/app

#CMD tail -f /dev/null
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
