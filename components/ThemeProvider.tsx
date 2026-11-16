import React, { ReactNode } from 'react';

type ThemeProviderProps = {
  children: ReactNode;
};

/**
 * Theme được áp dụng bởi inline script trong `_document` trước khi React chạy.
 * Provider này chỉ giữ children nguyên vẹn — trước đây nó bọc children trong
 * một div `visibility: hidden` rồi đổi cấu trúc sau khi mount, khiến toàn bộ
 * cây trang bị unmount/remount: mọi useEffect chạy 2 lần và nội dung bị hoãn
 * vẽ ~900ms (LCP tăng mạnh).
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  return <>{children}</>;
}

export default ThemeProvider;
