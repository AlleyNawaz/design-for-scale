// Project 04: Serverless API Handler Abstraction (auth + validation + structured response)
export function handleServerlessApi(event, authVerifier) {
  if (!authVerifier(event.headers?.authorization)) {
    return { statusCode: 401, body: JSON.stringify({ error: 'unauthorized' }) };
  }
  if (!event.body?.item) {
    return { statusCode: 400, body: JSON.stringify({ error: 'missing_item' }) };
  }
  return { statusCode: 201, body: JSON.stringify({ saved: event.body.item }) };
}
