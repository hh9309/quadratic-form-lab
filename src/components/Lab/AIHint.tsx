import React, { useState } from 'react';
import { Sparkles, Loader2, Send, Settings, X, Cpu } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { QuadraticForm, Step, getCenter } from '../../lib/math';

interface Props {
  q: QuadraticForm;
  steps: Step[];
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const AIHint: React.FC<Props> = ({ q, steps }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [question, setQuestion] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  
  // Settings state
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("gemini-1.5-flash");

  const getHint = async () => {
    if (loading || !question.trim()) return;
    
    if (!apiKey) {
      setMessages(prev => [...prev, { role: 'assistant', content: "请先在设置中输入您的 API Key 以启用 AI 洞察功能。此操作为浏览器本地调用，不会存储您的密钥。" }]);
      setShowSettings(true);
      return;
    }

    const currentQuestion = question;
    setQuestion("");
    setMessages(prev => [...prev, { role: 'user', content: currentQuestion }]);
    setLoading(true);

    try {
      const { h, k } = getCenter(q);
      const formula = `${q.a.toFixed(2)}x^2 ${q.b >= 0 ? '+' : ''}${q.b.toFixed(2)}xy ${q.c >= 0 ? '+' : ''}${q.c.toFixed(2)}y^2${q.d !== 0 ? (q.d > 0 ? ' + ' : ' - ') + Math.abs(q.d).toFixed(2) + 'x' : ''}${q.e !== 0 ? (q.e > 0 ? ' + ' : ' - ') + Math.abs(q.e).toFixed(2) + 'y' : ''}`;
      
      let responseText = "";

      if (model.includes("gemini")) {
        const genAI = new GoogleGenAI({ 
          apiKey: apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });

        const prompt = `
          You are a Math Professor. 
          Context: f(x,y) = ${formula}. Matrix: ${JSON.stringify([[q.a, q.b/2], [q.b/2, q.c]])}. Center: (${h.toFixed(2)}, ${k.toFixed(2)}).
          Steps so far: ${steps.map(s => s.description).join(' -> ')}.
          Student Query: ${currentQuestion}

          Instruction:
          1. Be concise (max 150 Chinese characters). 
          2. Give conceptual hints (rotation/translation/standardization) without giving final answers.
          3. Mandatory: Directly ask one clarifying question based on the specific math properties of THIS quadratic form.
             - e.g., if b ≠ 0, ask about axis rotation.
             - e.g., if (h,k) ≠ (0,0), ask about coordinate translation.
          4. Respond in professional, encouraging Chinese.
        `;

        const response = await genAI.models.generateContent({
          model: model === 'gemini-1.5-flash' ? 'gemini-3-flash-preview' : model,
          contents: prompt
        });
        
        responseText = response.text || "未能生成有效内容，请检查网络或 API Key。";
      } else if (model === "deepseek-v4-pro") {
        const response = await fetch("https://api.deepseek.com/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "deepseek-v4-pro",
            messages: [
              {
                role: "system",
                content: "You are a linear algebra professor. Respond in Chinese."
              },
              {
                role: "user",
                content: `
                  数学上下文：
                  - 二次型参数：a=${q.a}, b=${q.b}, c=${q.c}, d=${q.d}, e=${q.e}
                  - 当前公式：${formula}
                  - 中心点：(${h.toFixed(2)}, ${k.toFixed(2)})
                  - 学生提问：${currentQuestion}
                  
                  要求：
                  1. 简明扼要（150字以内）。
                  2. 给出几何启发，不要直接给答案。
                  3. 必须基于当前参数（如b不为0代表旋转，中心不为原点代表平移）向学生提一个启发式的问题。
                  4. 使用专业的数学教授口吻。
                `
              }
            ]
          })
        });
        const data = await response.json();
        responseText = data.choices?.[0]?.message?.content || "无法解析 DeepSeek 的响应，请检查 API Key。";
      }

      setMessages(prev => [...prev, { role: 'assistant', content: responseText }]);
    } catch (error: any) {
      console.error(error);
      let errorMsg = "调用大模型时出错。请检查网络连接或 API Key 权限。";
      if (error.message?.includes('API_KEY_INVALID')) {
        errorMsg = "API Key 无效，请检查设置。";
      }
      setMessages(prev => [...prev, { role: 'assistant', content: errorMsg }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mt-8 p-6 bg-white border border-slate-200 rounded-xl shadow-sm transition-all duration-300 min-h-[500px] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-pulse" />
          <p className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">AI 洞察助手</p>
        </div>
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className={`p-1.5 rounded-md transition-colors ${showSettings ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
        >
          <Settings size={14} />
        </button>
      </div>
      
      <div className="flex-1 flex flex-col relative">
        {showSettings ? (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="space-y-2">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">第 1 步：手工输入 API-Key (由厂商官网提供)</label>
              <input 
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="在此输入您的 API 密钥..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-[11px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">第 2 步：选择对应大模型</label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'gemini-1.5-flash', name: 'Gemini 3 Flash', desc: '新一代高性能多模态模型，极致响应速度' },
                  { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro', desc: '新一代旗舰推理模型，擅长复杂数学与代数逻辑分析' }
                ].map(m => (
                  <button
                    key={m.id}
                    onClick={() => setModel(m.id)}
                    className={`px-4 py-3 text-left rounded-lg border transition-all flex flex-col gap-0.5 ${
                      model === m.id 
                        ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500' 
                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Cpu size={12} className={model === m.id ? 'text-indigo-600' : 'text-slate-400'} />
                      <span className="text-[11px] font-bold">{m.name}</span>
                    </div>
                    <span className="text-[9px] opacity-60 ml-5">{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={() => setShowSettings(false)}
              className="w-full mt-4 py-3 bg-indigo-600 text-white text-[11px] font-bold rounded-lg hover:bg-indigo-700 transition-all shadow-md active:scale-[0.98]"
            >
              确认配置并开始对话
            </button>
          </div>
        ) : (
          <div className="h-full flex flex-col">
            <div className="flex-1 overflow-y-auto mb-4 bg-slate-50/50 rounded-xl p-4 border border-slate-100 min-h-[300px] space-y-4">
              {messages.length > 0 ? (
                messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                  >
                    <div className={`max-w-[85%] p-3 rounded-2xl text-[11px] leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none italic'
                    }`}>
                      {msg.role === 'assistant' && (
                        <span className="text-indigo-400 font-bold text-lg mr-1 leading-none italic">“</span>
                      )}
                      {msg.content}
                      {msg.role === 'assistant' && (
                        <span className="text-indigo-400 font-bold text-lg ml-1 leading-none italic">”</span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center px-4">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 mb-3">
                    <Sparkles size={20} className="text-indigo-400" />
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed max-w-[200px]">
                    您可以询问例如：“为什么这个二次型会出现负特征值？”或“如何通过平移消去一次项？”
                  </p>
                </div>
              )}
            </div>

            <div className="mt-auto">
              <div className="flex gap-2 p-1.5 bg-white border border-slate-200 rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/10 focus-within:border-indigo-500 transition-all">
                <input 
                  type="text" 
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="例如：解释一下特征向量在几何上的物理意义..."
                  className="flex-1 bg-transparent border-none rounded px-3 py-2 text-[11px] focus:outline-none placeholder:text-slate-300"
                  onKeyDown={(e) => e.key === 'Enter' && getHint()}
                />
                <button 
                  onClick={getHint}
                  disabled={loading}
                  className="bg-indigo-600 text-white w-10 h-10 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-sm flex items-center justify-center active:scale-90"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
              </div>
              <p className="text-[9px] text-slate-400 text-center mt-3">
                * 请确保您的 API-Key 有效以获取精准的数学分析
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default AIHint;
