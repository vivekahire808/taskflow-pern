
const errorMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.isOperational
        ? err.message
        : 'Internal server error';

    // Handle oversized JSON payloads.
    if (err.type === 'entity.too.large') {
        statusCode = 413;
        message = 'Request body is too large. Maximum allowed size is 10 KB.';
    }

    const response = {
        status: statusCode >= 400 && statusCode < 500
            ? 'fail'
            : 'error',
        message
    };

    // Never expose stack traces in production.
    if (process.env.NODE_ENV !== 'production') {
        response.stack = err.stack;
    }

    res.status(statusCode).json(response);
};

export default errorMiddleware;
