FROM amazonlinux:2

# 1. Install Python 3.11 and LibreOffice/Tesseract
RUN yum install -y amazon-linux-extras && \
    amazon-linux-extras install -y python3.11 && \
    amazon-linux-extras enable epel && \
    yum clean metadata && \
    yum install -y epel-release && \
    yum install -y \
    libreoffice-writer \
    libreoffice-headless \
    tesseract \
    tesseract-langpack-eng \
    && yum clean all

# 2. Setup Lambda environment (RIC)
RUN pip3.11 install awslambdaric

WORKDIR /var/task
COPY requirements.txt .
RUN pip3.11 install -r requirements.txt --no-cache-dir
COPY lambda_function.py .

# Use the Lambda RIC as the entrypoint
ENTRYPOINT [ "/usr/bin/python3.11", "-m", "awslambdaric" ]
CMD [ "lambda_function.lambda_handler" ]
