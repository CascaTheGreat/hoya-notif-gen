import { useState } from "react";
import { fetchArticle } from "./helper";
import "./App.css";

function App() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<null | string>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [article, setArticle] = useState<null | {
    id: number;
    title: string;
    preview: string;
    imageUrl: string;
  }>(null);

  const handleFetchArticle = async () => {
    try {
      const fetchedArticle = await fetchArticle(url, warnings, setWarnings);
      setArticle(fetchedArticle);
    } catch (error) {
      console.error("Error fetching article:", error);
      setError(error instanceof Error ? error.message : String(error));
    }
  };

  return (
    <>
      <div className="App">
        <h1>Hoya Notif Gen</h1>
        <div className="input-container">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter article URL"
          />
          <button
            onClick={() => {
              setWarnings([]);
              handleFetchArticle();
            }}
          >
            Fetch Article
          </button>
        </div>
        {error && <p style={{ color: "red" }}>{error}</p>}
        {warnings.length > 0 && (
          <div>
            {warnings.map((warning, index) => (
              <p key={index} style={{ color: "orange" }}>
                {warning}
              </p>
            ))}
          </div>
        )}
        {article && (
          <div className="card">
            <label>Notification title</label>
            <h2>{article.title}</h2>
            <label>Notification text</label>
            <h2>{article.preview}</h2>
            <label>Notification image</label>
            <h2>{article.imageUrl}</h2>
            <label>articleId</label>
            <h2>{article.id}</h2>
            <button
              onClick={() => {
                window.open(
                  "https://console.firebase.google.com/u/0/project/the-hoya-gu/notification/compose",
                  "_blank"
                );
              }}
            >
              Go to Sending Console
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
