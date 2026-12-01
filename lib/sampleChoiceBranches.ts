import type { Answer, ChoiceQuestion, Question } from './types'

export type ChoiceBranches = {
  selector: string
  resultQuestion: ChoiceQuestion
  byChoice: Partial<Record<string, string>>
}

/** Keep results aligned when providers choose different branches of the same question. */
export function projectChoiceBranches(questions: Question[], { selector, resultQuestion, byChoice }: ChoiceBranches) {
  const branchNames = new Set(Object.values(byChoice))

  function replaceBranches<Row extends { name: string }>(rows: Row[], result: Row): Row[] {
    return rows.flatMap((row) => {
      if (row.name === selector) return [row, result]
      return branchNames.has(row.name) ? [] : [row]
    })
  }

  return {
    questions: replaceBranches(questions, resultQuestion),
    answers(answers: Answer[]): Answer[] {
      const root = answers.find((answer) => answer.name === selector)
      const branchName = root?.kind === 'choice' && byChoice[root.choice]
      const dish = branchName ? answers.find((answer) => answer.name === branchName) : undefined
      return replaceBranches(answers, dish
        ? { ...dish, name: resultQuestion.name }
        : { kind: 'unselected-branch', name: resultQuestion.name })
    },
  }
}
