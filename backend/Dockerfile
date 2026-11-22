
FROM maven:3.9-eclipse-temurin-24 AS build

WORKDIR /app

COPY cinema-oracle/pom.xml ./pom.xml
COPY cinema-oracle/src ./src

RUN mvn clean package -DskipTests

FROM eclipse-temurin:24-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
