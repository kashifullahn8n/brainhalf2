FROM public.ecr.aws/lambda/python:3.8

# 1. Install EPEL Repo for AL2
RUN amazon-linux-extras install -y epel && \
    yum clean metadata && \
    yum install -y \
    libreoffice-writer \
    libreoffice-headless \
    tesseract \
    tesseract-langpack-eng \
    && yum clean all

# 2. Copy application files
COPY requirements.txt ${LAMBDA_TASK_ROOT}
RUN pip install -r requirements.txt --no-cache-dir
COPY lambda_function.py ${LAMBDA_TASK_ROOT}

CMD [ "lambda_function.lambda_handler" ]
