# 部署與維護

專案網址為 [AI Agent 互動學習站](https://5401j.github.io/ai-robot-learning/)。Repository 的 Pages 發佈來源使用 GitHub Actions。

```powershell
uv --no-cache run --no-project python -I tools/build.py
uv run --no-project python -I -m http.server 8765 --directory dist
```

開啟 `http://localhost:8765/` 預覽。CI 在 `/ai-robot-learning/` 子路徑測試七分頁、資料搜尋、標記、重新整理、閃卡、檢核和決策工具。公開成品只有 `dist/index.html`，導覽使用網址片段。

審查變更後，只加入本次公開檔案。使用一般提交流程更新主分支，或透過分支及 Pull Request 合併。

```powershell
git status --short
git diff --check
git push origin main
gh run list --workflow pages.yml --limit 3
gh run watch
```

若近期有多次部署，先從 `gh run list` 取得確切的 run ID，再以 `gh run watch RUN_ID` 追蹤。工作流程完成後，重新整理正式網址及 `#topics`，並檢查預期內容。
