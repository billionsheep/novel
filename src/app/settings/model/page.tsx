import { getModelSettings } from "@/modules/settings/service";

export const dynamic = "force-dynamic";

export default async function ModelSettingsPage() {
  const settings = await getModelSettings();

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">Model Settings</p>
          <h1 className="page-title">模型设置</h1>
          <p className="muted">首版只接一个 OpenAI 兼容入口。也支持把 `Base URL` 设为 `mock://local`，直接启用本地演示模型。</p>
        </div>
        <div className={`pill ${settings.isReady ? "success" : "warning"}`}>
          {settings.isMockMode ? "本地 Mock 模式" : settings.hasApiKey ? "已保存 API Key" : "尚未配置 API Key"}
        </div>
      </div>

      <section className="card stack">
        <form action="/api/settings/model" method="post" className="form-grid">
          <div className="field">
            <label htmlFor="baseUrl">Base URL</label>
            <input id="baseUrl" name="baseUrl" defaultValue={settings.baseUrl} />
          </div>
          <div className="field">
            <label htmlFor="model">模型名</label>
            <input id="model" name="model" defaultValue={settings.model} />
          </div>
          <div className="field">
            <label htmlFor="temperature">Temperature</label>
            <input id="temperature" name="temperature" type="number" step="0.1" defaultValue={settings.temperature} />
          </div>
          <div className="field">
            <label htmlFor="maxTokens">Max Tokens</label>
            <input id="maxTokens" name="maxTokens" type="number" defaultValue={settings.maxTokens} />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="apiKey">API Key</label>
            <input id="apiKey" name="apiKey" type="password" placeholder={settings.hasApiKey ? "留空表示沿用已保存的 Key" : "输入新的 API Key"} />
          </div>
          <div className="row" style={{ gridColumn: "1 / -1" }}>
            <button className="button" type="submit">保存模型配置</button>
          </div>
        </form>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <p className="muted">想直接本地演示 AI 队列，可以启用内置 Mock 模型，不需要外部 API。</p>
          <form action="/api/settings/model" method="post">
            <input type="hidden" name="baseUrl" value="mock://local" />
            <input type="hidden" name="model" value="mock-serial-novelist" />
            <input type="hidden" name="temperature" value="0.7" />
            <input type="hidden" name="maxTokens" value="3200" />
            <input type="hidden" name="apiKey" value="" />
            <button className="button secondary" type="submit">启用本地 Mock 模型</button>
          </form>
        </div>
      </section>
    </div>
  );
}
