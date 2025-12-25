import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertScan } from "@shared/schema";

// GET /api/scans/latest
export function useLatestScan() {
  return useQuery({
    queryKey: [api.scans.latest.path],
    queryFn: async () => {
      const res = await fetch(api.scans.latest.path, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch latest scan");
      return api.scans.latest.responses[200].parse(await res.json());
    },
    refetchInterval: 1000, // Poll every second for real-time updates
  });
}

// GET /api/scans/:id
export function useScan(id: number) {
  return useQuery({
    queryKey: [api.scans.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.scans.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch scan");
      return api.scans.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
    refetchInterval: (query) => {
      const data = query.state.data as any;
      return data?.status === 'scanning' ? 1000 : false;
    },
  });
}

// POST /api/scans
export function useCreateScan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertScan) => {
      const res = await fetch(api.scans.create.path, {
        method: api.scans.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create scan");
      return api.scans.create.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.scans.latest.path] });
      // Also trigger the simulation immediately after creation for better UX flow
      startSimulation.mutate(data.id);
    },
  });
}

// POST /api/scans/:id/simulate (Trigger backend simulation logic)
const startSimulation = {
  mutate: async (id: number) => {
    await fetch(buildUrl(api.scans.simulate.path, { id }), {
      method: api.scans.simulate.method,
      credentials: "include",
    });
  }
};

// POST /api/scans/:id/reverse
export function useReverseHack() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.scans.reverse.path, { id });
      const res = await fetch(url, {
        method: api.scans.reverse.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to reverse hack");
      return api.scans.reverse.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scans.latest.path] });
    },
  });
}
