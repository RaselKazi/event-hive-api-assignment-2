import type { Response } from "express";

interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

const sendResponse = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T,
): Response<ApiSuccessResponse<T>> => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export default sendResponse;
