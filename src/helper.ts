import axios from "axios";

type Article = {
  id: number;
  title: string;
  preview: string;
  imageUrl: string;
};

const parseArticle = (content: string) => {
  const paragraphs = content.split("\n");
  for (let i = 0; i < paragraphs.length; i++) {
    //removes inline figures or ratings from the guide
    if (
      paragraphs[i].startsWith("<figure") ||
      paragraphs[i].startsWith("<p><img")
    ) {
      paragraphs.splice(i, 1);
    }
    paragraphs[i] = paragraphs[i].replaceAll(/<[^>]*>/g, "");
    paragraphs[i] = paragraphs[i].replaceAll(/&#8217;/g, "’");
    paragraphs[i] = paragraphs[i].replaceAll(/&nbsp;/g, " ");
    paragraphs[i] = paragraphs[i].replaceAll(/&#8230;/g, "…");
    paragraphs[i] = paragraphs[i].trim();
  }
  return paragraphs;
};

export const fetchArticle = async (
  url: string,
  warnings: string[],
  setWarnings: React.Dispatch<React.SetStateAction<string[]>>
): Promise<Article> => {
  const apiUrl = "https://thehoya.com/wp-json/wp/v2/posts";
  warnings = [];

  const articleSlug = url.split("/").filter(Boolean).pop();
  console.log("Fetching article with slug:", articleSlug);

  try {
    const response = await axios.get(apiUrl, {
      params: { per_page: 1, page: 1, slug: articleSlug },
    });

    const articles = response.data;
    if (articles.length === 0) {
      throw new Error("Article not found");
    }

    const articleData = articles[0];
    if (articleData.title.rendered.length > 25) {
      warnings.push("WARNING: Article title exceeds 25 characters");
      setWarnings([...warnings]);
    }
    if (articleData.excerpt.rendered.replace(/<[^>]+>/g, "").length > 50) {
      warnings.push("WARNING: Article preview exceeds 50 characters");
      setWarnings([...warnings]);
    }

    // filter articleData.content.rendered to find the first image tag src
    const imageUrl = (() => {
      const imgTagMatch = articleData.content.rendered.match(
        /<img[^>]+src="([^">]+)"/
      );
      return imgTagMatch ? imgTagMatch[1] : null;
    })();

    if (!imageUrl) {
      warnings.push("WARNING: No image found in article content");
      setWarnings([...warnings]);
    }

    return {
      id: articleData.id,
      title: parseArticle(articleData.title.rendered).join(" "),
      preview: parseArticle(articleData.excerpt.rendered).join(" "),
      imageUrl: imageUrl || "",
    };
  } catch (error) {
    console.error("Error fetching article:", error);
    throw error;
  }
};
