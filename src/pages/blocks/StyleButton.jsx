import React from 'react';
import '../../styles/StyleButton.css';

const StyleButton = ({ text = '', cls = '', style = {}, onClick }) => {
  return (
    <div className="button-container">
      <button
        className={`style-button ${cls}`}
        style={style}
        onClick={onClick}
      >
        {text}
      </button>
    </div>
  );
};

export default StyleButton;
