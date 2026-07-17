import json


def response(status, body):
    return {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(body)
    }


def lambda_handler(event, context):

    print("===== NUEVA INVOCACIÓN =====")
    print(json.dumps(event, indent=2))

    route = event.get("routeKey", "")

    if route == "GET /health":
        return response(200, {
            "status": "ok",
            "service": "mi-api-serverless"
        })

    return response(404, {
        "error": "Ruta no encontrada"
    })