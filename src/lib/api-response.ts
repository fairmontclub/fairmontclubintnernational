import { NextResponse } from "next/server";

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  timestamp: string;
}

export interface ApiFailure {
  ok: false;
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
  timestamp: string;
}

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export function apiOk<T>(data: T, status = 200) {
  const body: ApiSuccess<T> = {
    ok: true,
    data,
    timestamp: new Date().toISOString(),
  };
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

export function apiError(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>
) {
  const body: ApiFailure = {
    ok: false,
    error: {
      code,
      message,
      ...(fields ? { fields } : {}),
    },
    timestamp: new Date().toISOString(),
  };
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}
