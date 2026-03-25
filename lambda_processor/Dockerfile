FROM amazonlinux:2

# 1. Manually Enable EPEL and install dependencies
RUN yum install -y https://dl.fedoraproject.org/pub/epel/epel-release-latest-7.noarch.rpm && \
    yum install -y \
    libreoffice-writer \
    libreoffice-headless \
    tesseract \
    tesseract-langpack-eng \
    python3 \
    python3-pip \
    && yum clean all

# 2. Setup Lambda environment
RUN pip3 install awslambdaric

WORKDIR /var/task
COPY requirements.txt .
RUN pip3 install -r requirements.txt --no-cache-dir
COPY lambda_function.py .

ENTRYPOINT [ "/usr/bin/python3", "-m", "awslambdaric" ]
CMD [ "lambda_function.lambda_handler" ]
