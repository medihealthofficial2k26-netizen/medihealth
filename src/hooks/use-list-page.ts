"use client";

import { useState } from "react";

export function useListPage(defaultPageSize = 8) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const resetPage = () => setPage(1);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    resetPage();
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    resetPage();
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    resetPage();
  };

  return {
    page,
    pageSize,
    search,
    status,
    setPage,
    setPageSize: handlePageSizeChange,
    setSearch: handleSearchChange,
    setStatus: handleStatusChange,
    params: { page, pageSize, search, status },
  };
}
