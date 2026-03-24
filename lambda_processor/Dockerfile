FROM public.ecr.aws/lambda/python:3.11

# 1. Install necessary build tools and attempt to enable EPEL properly
RUN yum install -y yum-utils shadow-utils tar gzip wget && \
    yum install -y https://dl.fedoraproject.org/pub/epel/epel-release-latest-7.noarch.rpm || true

# 2. Cleanup and install LibreOffice and Tesseract
# We use --nogpgcheck in case of certificate issues during the build
RUN yum install -y --nogpgcheck \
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
