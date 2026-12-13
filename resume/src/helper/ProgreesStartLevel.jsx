import React from "react";
import { Star } from "lucide-react";

const ProgressStarLevel = ({
  progress = 0,
  size = 14,
  color = "text-amber-500",
  fill = "fill-amber-400",
}) => {
  // Clamp between 0-100
  const value = Math.max(0, Math.min(progress, 100));

  // 0-100 => 0-5 stars
  const rating = value / 20;

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        let width = 0;

        if (rating >= star) {
          width = 100; // Full
        } else if (rating >= star - 0.5) {
          width = 50; // Half
        }

        return (
          <div
            key={star}
            className="relative"
            style={{ width: size, height: size }}
          >
            {/* Empty Star */}
            <Star
              size={size}
              className={`absolute inset-0 ${color}`}
            />

            {/* Filled Star */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${width}%` }}
            >
              <Star
                size={size}
                className={`${color} ${fill}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ProgressStarLevel;