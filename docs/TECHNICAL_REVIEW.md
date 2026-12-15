# 技術審查

| 觀念 | 已採表述 | 下次查核 |
| --- | --- | --- |
| 因果注意力 | 目前位置可以看自己與更早的位置 | 增加可手算的矩陣練習 |
| 檢索與微調 | 比較資料版本與任務表現兩種不同問題 | 補固定題組的比較設計 |
| 工具驗證 | 格式、資料、權限及結果分別查核 | 追加逾時後重送的教學例 |
| 邊緣量測 | 資料表示容量、峰值、等待時間與吞吐分開說明 | 補各指標的實際量測位置 |

技術來源以網站連結的公開原論文為起點。保留測試條件及適用範圍。

## 2026-12-15 七主題複核

| 主題 | 對照後的教學補充 | 公開來源 |
| --- | --- | --- |
| 語言模型基礎 | 鑑別與生成、LSTM 閘門算例、因果遮罩矩陣、多頭與解碼、提示與權重更新 | [PyTorch LSTM](https://docs.pytorch.org/docs/stable/generated/torch.nn.LSTM.html)、[Transformer](https://arxiv.org/abs/1706.03762) |
| 資料與模型適應 | 領域落差、PEFT 家族及變體、資料品質和多任務評估 | [PEFT](https://huggingface.co/docs/peft/package_reference/lora)、[合成資料遞迴訓練研究](https://www.nature.com/articles/s41586-024-07566-y) |
| 工具與多模態 | 提案與驗證分層、圖文編碼及可查核的感知資料 | [JSON Schema](https://json-schema.org/draft/2020-12/json-schema-validation)、[BLIP-2](https://proceedings.mlr.press/v202/li23q.html) |
| Agent 決策 | 以動畫追新證據與改計畫，對照檢索、決策與控制權 | [ReAct](https://arxiv.org/abs/2210.03629)、[IRCoT](https://aclanthology.org/2023.acl-long.557/) |
| 邊緣部署 | Prefill／Decode、訓練顯存用法、多卡分工與驗證 | [FlashAttention](https://arxiv.org/abs/2205.14135)、[推測解碼](https://proceedings.mlr.press/v202/leviathan23a.html)、[DistServe](https://arxiv.org/abs/2401.09670) |
| 有限資源決策 | 工具圖排序與硬依賴、排序與完成率的量測 | [PageRank](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_analysis.pagerank_alg.pagerank.html)、[排序評估](https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-of-ranked-retrieval-results-1.html) |
| 整合與評估 | 串流、事件窗口、視覺檢索與知識審核；以自製流程圖和算例呈現 | [CLIP](https://proceedings.mlr.press/v139/radford21a.html)、[ColPali](https://arxiv.org/abs/2407.01449) |

圖解和算例均標明為教學示意。此版界面按 [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 查核鍵盤焦點、觸控範圍、小視窗重排和動畫控制。自動化涵蓋 Chromium 的指定視窗與操作。
