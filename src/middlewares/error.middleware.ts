import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/errors/app.error";

export const appErrorHandler = (err: AppError, req: Request, res: Response, next: NextFunction) => {
    console.log("Error: ", err);
    const status = (err && typeof err.statusCode === 'number') ? err.statusCode : 500;
    res.status(status).json({
        success: false,
        message: err?.message || 'Internal Server Error',
    });
}

export const genericErrorHandler = (err: AppError, req: Request, res: Response, next: NextFunction) => {
    console.log("Error: ", err);
    const status = (err && typeof err.statusCode === 'number') ? err.statusCode : 500;
    res.status(status).json({
        success: false,
        message: err?.message || 'Internal Server Error',
    });
}