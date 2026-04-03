# AWS Lambda Dockerfile for Heavy Jobs (LibreOffice + Tesseract)
# Using the high-performance LibreOffice base image from Shelf
FROM public.ecr.aws/shelf/lambda-libreoffice-base:25.8-python3.12-x86_64

# Install Tesseract (not included in the shelf base image)
RUN yum update -y && \
    yum install -y \
    tesseract \
    tesseract-langpack-eng \
    libXinerama \
    cups-libs \
    dbus-glib \
    libSM \
    libICE \
    libX11 \
    libXext \
    mesa-libGL

# The shelf image puts LibreOffice in /opt/libreofficeX.Y or similar
# We'll create a symlink so the handler can just call 'libreoffice'
# For 25.8, it should be /opt/libreoffice25.8
RUN ln -s /opt/libreoffice25.8/program/soffice /usr/local/bin/libreoffice

# Set the Lambda task root (managed by the base image)
WORKDIR ${LAMBDA_TASK_ROOT}

# Copy requirements
COPY requirements.txt .
RUN pip install -r requirements.txt --target "${LAMBDA_TASK_ROOT}"

# Copy handler
COPY lambda_function.py "${LAMBDA_TASK_ROOT}"

# The base image already has the ENTRYPOINT/CMD set up for Lambda, 
# but we explicitly define our handler.
CMD [ "lambda_function.handler" ]
