ARG IRIS_IMAGE
FROM ${IRIS_IMAGE}
COPY --chown=irisowner:irisowner src/ /opt/irisapp/src/
COPY --chown=irisowner:irisowner build.sh /opt/irisapp/build.sh
RUN bash /opt/irisapp/build.sh
