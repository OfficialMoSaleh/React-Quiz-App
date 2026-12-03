import React, { useContext } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import QuestionBox from '../../components/QuestionBox/QuestionBox';
import Scoreboard from '../ScoreBoard/Scoreboard';
import quizContext from '../../context/quizContext';

const QuizArea = () => {
  const { questions, currentIndex, status } = useContext(quizContext);

  if (status === 'finished') {
    return (
      <div className="page-shell">
        <Scoreboard />
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) return null;

  return (
    <div className="page-shell">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -28 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
        >
          <QuestionBox questionData={currentQuestion} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default QuizArea;
