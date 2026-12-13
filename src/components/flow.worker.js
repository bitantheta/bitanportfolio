import { createFlow } from "./flow";

let model;
self.onmessage = ({data}) => {
  if (data.settings) model = createFlow(data.settings);
  for (let i = 0; i < data.steps; i++) model.step();
  const field = model.velocity.slice();
  self.postMessage(field, [field.buffer]);
};
