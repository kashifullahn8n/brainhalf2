FROM public.ecr.aws/lambda/python:3.11

# 1. Install EPEL properly for AL2
RUN yum install -y https://dl.fedoraproject.org/pub/epel/epel-release-latest-7.noarch.rpm || true && \
    yum clean all && \
    yum makecache

# 2. Install LibreOffice and Tesseract
# Note: we use '*' for packages to handle version strings if needed
RUN yum install -y \
    libreoffice-writer \
    libreoffice-headless \
    tesseract \
    tesseract-langpack-eng \
    && yum clean all

COPY requirements.txt ${LAMBDA_TASK_ROOT}
RUN pip install -r requirements.txt --no-cache-dir
COPY lambda_function.py ${LAMBDA_TASK_ROOT}

CMD [ "lambda_function.lambda_handler" ]
