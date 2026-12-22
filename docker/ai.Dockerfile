FROM python:3.11-slim
WORKDIR /app
COPY ai-service/requirements.txt ./
RUN pip install --no-cache-dir --default-timeout=120 --retries=5 -r requirements.txt
COPY ai-service .
# Medical PDFs used by the RAG pipeline (source of truth stays in frontend/public)
COPY frontend/public/papiersMedicales ./medical_docs
ENV MEDICAL_DOCS_PATH=/app/medical_docs
ENV RAG_VECTOR_DIR=/app/knowledge_db
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
