export function sendSuccess(res, { statusCode = 200, message = "Success", data = null, meta = null }) {
  const body = {
    success: true,
    message
  };

  if (data !== null) {
    body.data = data;
  }

  if (meta !== null) {
    body.meta = meta;
  }

  return res.status(statusCode).json(body);
}

export function sendCreated(res, { message = "Created", data = null, meta = null }) {
  return sendSuccess(res, {
    statusCode: 201,
    message,
    data,
    meta
  });
}
