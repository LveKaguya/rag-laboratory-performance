import type { KnowledgeDocument } from '../../knowledge-base/state'
import type { Experiment, ExperimentConfig } from '../model/experiment'

export interface ExperimentsApi {
  run(config: ExperimentConfig, documents: readonly KnowledgeDocument[], simulateFailure?: boolean): Promise<Experiment>
}
