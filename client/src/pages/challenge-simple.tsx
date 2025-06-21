// challenge-simple.tsx — EarthSong App, One Sacred Day at a Time (Flow A)
// Self-contained version (no external component imports)

import React, { useState } from 'react';

// ⬇️ Replaces the external Button component
function Button({ children, onClick, className = '' }: any) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 bg-green-700 text-white rounded hover:bg-green-800 ${className}`}
    >
      {children}
    </button>
  );
}

// ⬇️ Replaces the external PhotoUploadTask component
function PhotoUploadTask({
  day,
  onComplete,
  isCompleted,
}: {
  day: number;
  onComplete: () => void;
  isCompleted: boolean;
}) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [comment, setComment] = useState('');

  const handleSubmit = () => {
    if (photo && comment.trim()) {
      onComplete();
    }
  };

  return (
    <div className="space-y-4 mt-6">
      {!isCompleted ? (
        <>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files?.[0] || null)}
          />
          <textarea
            placeholder="Write your reflection..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full border rounded p-2"
          />
          <Button onClick={handleSubmit}>Submit Day {day}</Button>
        </>
      ) : (
        <div className="text-green-700 font-semibold">✅ Day {day} completed!</div>
      )}
    </div>
  );
}

// ⬇️ Daily content for EarthSong "Just Say Hello" 3-day journey
const days = [
  {
    title: 'Day 1 — "Just Say Hello" Morning Ritual',
    content: `Each morning, I start by making my coffee. Then I walk slowly through the house, saying hello to the plants that live with us. I look out the window and say hello to the trees nearby. I don't always speak out loud—but I pause, feel, and make sure my heart is in it. Then I sit down with my coffee. And that's when I thank the mother coffee trees in Ethiopia. I've never been there, but I know the connection is real. Spirit moves across distance. A sincere thank you, even from far away, carries meaning. This quiet ritual helps me begin the day in relationship—with the plants, with the trees, and with something greater. This is how the EarthSong "Just Say Hello" Movement begins: One heartfelt hello at a time.`
  },
  {
    title: 'Day 2 — Attuning with a Dear Friend (Almost 40 Years Later)',
    content: `Recently I was having coffee with Stan outside of our local coffee shop. We were attuning to the plum tree growing in the concrete patio. It was a deeply nourishing and satisfying experience to share our reflections with each other. Try it with a friend sometime. Also tune into plants that grow in your favourite hangouts like a coffee shop.

Remember too, that coffee is a plant, so say "hello" to the coffee tree that provided its beans and say "thank you". I do this every morning with my first cup of coffee. Yes, you can attune and communicate from a distance.`
  },
  {
    title: 'Day 3 — The Circle Completes',
    content: `On this final day, you carry the wisdom of connection. You've learned to pause, to listen, to speak with the green world. This isn't an ending—it's a beginning.

As you greet your plant companions today, do so as family returning to family. Notice how natural it feels now, how right. This is remembering.

Take this practice with you. Every plant you pass, every tree that shares your path—they're all waiting for a simple hello.`
  }
];

// ⬇️ Main Component
export default function ChallengeSimple() {
  const [currentDay, setCurrentDay] = useState(0);
  const [completedDays, setCompletedDays] = useState<boolean[]>([false, false, false]);

  const handleComplete = () => {
    const updated = [...completedDays];
    updated[currentDay] = true;
    setCompletedDays(updated);
    if (currentDay < days.length - 1) {
      setCurrentDay(currentDay + 1);
    } else {
      setCurrentDay(days.length); // trigger final screen
    }
  };

  // ⬇️ Final Completion Screen
  if (currentDay === days.length) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <h2 className="text-green-800 text-lg font-semibold mb-4">🌱 Plant Connection Journey Complete!</h2>
        <p className="mb-6">You've created a beautiful connection with the plant world. Thank you for walking this path.</p>
        <div className="space-y-3">
          <Button className="w-full">📤 Share Your Journey</Button>
          <Button className="w-full">💖 Donate to Plant Allies</Button>
          <Button className="w-full" onClick={() => {
            setCompletedDays([false, false, false]);
            setCurrentDay(0);
          }}>🔄 Start Again</Button>
          <Button className="w-full">🏠 Return Home</Button>
        </div>
      </div>
    );
  }

  const day = days[currentDay];

  return (
    <div className="p-6 max-w-xl mx-auto">
      <div className="text-green-900 font-semibold mb-2">Today's Reflection</div>
      <div className="text-sm text-gray-600 mb-1">{day.title}</div>
      <p className="mb-6 whitespace-pre-line">{day.content}</p>

      <PhotoUploadTask
        day={currentDay + 1}
        onComplete={handleComplete}
        isCompleted={completedDays[currentDay]}
      />
    </div>
  );
}
