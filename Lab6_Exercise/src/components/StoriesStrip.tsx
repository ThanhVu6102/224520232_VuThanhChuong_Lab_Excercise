import React from "react";
import type { StoryProps } from "../types/post";

interface StoriesStripProps {
  stories: StoryProps[];
}

export const StoriesStrip: React.FC<StoriesStripProps> = ({ stories }) => {
  return (
    <section className="stories-strip" aria-label="Real-time player incident logs">
      <ul className="stories-list">
        {stories.map((story) => (
          <li key={story.id} className="story-item">
            <img
              src={story.avatarUrl}
              alt={`${story.player} incident avatar`}
              className="story-avatar"
              loading="lazy"
            />
            <div className="story-meta">
              <strong className="story-player">{story.player}</strong>
              <span className="story-tag">{story.incidentTag}</span>
              <time className="story-time">{story.timestamp}</time>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
