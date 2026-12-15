import { Component, createRef } from "react";
import type { ReactNode } from "react";

interface EventLogProps {
  logs: ReactNode[];
}

export default class EventLog extends Component<EventLogProps> {
  body = createRef<HTMLDivElement>();

  render() {
    return (
      <div className="EventLogContainer panel">
        <h2 className="EventLogTitle">Histórico</h2>
        <div className="EventLogBody" ref={this.body}>
          {this.props.logs.map((x, index) => {
            if (index === this.props.logs.length - 1) {
              return (
                <p key={index} className="new">
                  {x}
                </p>
              );
            }
            return <p key={index}>{x}</p>;
          })}
        </div>
      </div>
    );
  }

  scrollToBottom = () => {
    // Scrolls only the log: scrollIntoView would also move the page
    const body = this.body.current;
    if (body) body.scrollTop = body.scrollHeight;
  };

  componentDidMount() {
    this.scrollToBottom();
  }

  componentDidUpdate() {
    this.scrollToBottom();
  }
}
