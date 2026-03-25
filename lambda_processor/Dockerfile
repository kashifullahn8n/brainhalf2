FROM public.ecr.aws/lambda/python:3.11

# 1. Install necessary build tools and enable EPEL and Amazon Linux Extras
RUN yum install -y amazon-linux-extras && \
    amazon-linux-extras enable epel && \
    yum clean metadata && \
    yum install -y epel-release

# 2. Install LibreOffice and Tesseract
RUN yum install -y \
    libreoffice-writer \
    libreoffice-headless \
    tesseract \
    tesseract-langpack-eng \
    && yum clean all \
    && rm -rf /var/cache/yum

# 3. Copy application files
COPY requirements.txt ${LAMBDA_TASK_ROOT}
RUN pip install -r requirements.txt --no-cache-dir
COPY lambda_function.py ${LAMBDA_TASK_ROOT}

CMD [ "lambda_function.lambda_handler" ]
