# ---- Estágio 1: Build Maven (Quarkus fast-jar) ----
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /build

COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src
RUN mvn -B package -DskipTests -Dquarkus.package.jar.type=fast-jar

# ---- Estágio 2: Runtime mínimo não-root ----
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S fitwork && adduser -S -G fitwork fitwork

COPY --from=build --chown=fitwork:fitwork /build/target/quarkus-app/lib/ /app/lib/
COPY --from=build --chown=fitwork:fitwork /build/target/quarkus-app/*.jar /app/
COPY --from=build --chown=fitwork:fitwork /build/target/quarkus-app/app/ /app/app/
COPY --from=build --chown=fitwork:fitwork /build/target/quarkus-app/quarkus/ /app/quarkus/

USER fitwork
EXPOSE 8080

ENTRYPOINT ["java", "-Dquarkus.http.host=0.0.0.0", "-Djava.util.logging.manager=org.jboss.logmanager.LogManager", "-jar", "/app/quarkus-run.jar"]
