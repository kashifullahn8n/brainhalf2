FROM public.ecr.aws/lambda/python:3.11

# In AL2023, we use dnf for package management. 
# LibreOffice is typically in standard repos or can be added.
# For simplicity, we ensure EPEL-like repos or use the built-in ones.

RUN dnf install -y \
    libreoffice-writer \
    libreoffice-headless \
    tesseract \
    tesseract-langpack-eng \
    && dnf clean all

COPY requirements.txt ${LAMBDA_TASK_ROOT}
RUN pip install -r requirements.txt --no-cache-dir
COPY lambda_function.py ${LAMBDA_TASK_ROOT}

CMD [ "lambda_function.lambda_handler" ]
