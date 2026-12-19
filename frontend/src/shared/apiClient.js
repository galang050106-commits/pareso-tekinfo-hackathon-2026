import { API_BASE_URL } from "./contracts";
import {
  evaluateMock,
  generateMockParentCard,
  getMockCurriculum,
  getMockDictionary,
  getMockMetrics,
} from "./mockData";

const REQUEST_TIMEOUT_MS = 6000;

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutMs = path === "/api/health" ? 2500 : REQUEST_TIMEOUT_MS;
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
    if (!response.ok) {
      throw new Error(`API ${path} merespons HTTP ${response.status}`);
    }
    return response;
  } finally {
    window.clearTimeout(timeout);
  }
}

async function requestJson(path, options) {
  const response = await request(path, options);
  return response.json();
}

function withLiveSource(data) {
  return { ...data, is_mock: false };
}

export const apiClient = {
  async getHealth() {
    try {
      const data = await requestJson("/api/health");
      return withLiveSource(data);
    } catch (error) {
      return {
        status: "unavailable",
        db_backend: "browser mock",
        is_mock: true,
        fallback_reason: error.message,
      };
    }
  },

  async getCurriculum(region = "padang", phase = "fase_a") {
    try {
      const params = new URLSearchParams({ region, phase });
      return withLiveSource(await requestJson(`/api/curriculum?${params}`));
    } catch (error) {
      return {
        ...getMockCurriculum(region, phase),
        fallback_reason: error.message,
      };
    }
  },

  async getDictionary() {
    try {
      return withLiveSource(await requestJson("/api/dictionary"));
    } catch (error) {
      return { ...getMockDictionary(), fallback_reason: error.message };
    }
  },

  async evaluateUtterance(payload) {
    try {
      const data = await requestJson("/api/evaluate", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return withLiveSource(data);
    } catch (error) {
      return {
        ...evaluateMock(payload),
        fallback_reason: error.message,
      };
    }
  },

  async downloadKktpPdf(payload) {
    const response = await request("/api/kktp/pdf", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/pdf")) {
      throw new Error("Respons backend bukan berkas PDF.");
    }
    return response.blob();
  },

  async generateParentCard(payload) {
    try {
      return withLiveSource(
        await requestJson("/api/parent-card", {
          method: "POST",
          body: JSON.stringify(payload),
        })
      );
    } catch (error) {
      return {
        ...generateMockParentCard(payload),
        fallback_reason: error.message,
      };
    }
  },

  async getMetrics() {
    try {
      const data = await requestJson("/api/metrics");
      return withLiveSource({
        training_metrics: data.training_metrics || data.model_metrics || data,
        evaluation_report: data.evaluation_report || data,
      });
    } catch (error) {
      return { ...getMockMetrics(), fallback_reason: error.message };
    }
  },

  async resetSession() {
    try {
      const data = await requestJson("/api/session/reset", { method: "POST" });
      return withLiveSource(data);
    } catch (error) {
      return {
        ok: false,
        is_mock: true,
        fallback_reason: error.message,
      };
    }
  },
};
