# Integration examples

## Node.js instances, workspaces, routes, and test data

```ts
import { adjectives, domains, isLexid, lexid, lexids, technologies } from '@wry-smile/lexid'

const instanceName = lexid()
const serviceName = lexid({ segments: [adjectives, technologies, ['worker']] })
const workspace = lexid({ segments: [adjectives, domains] })
const workspacePath = isLexid(workspace) ? `/workspaces/${workspace}` : undefined
const testNames = lexids(20)
void [instanceName, serviceName, workspacePath, testNames]
```

## NestJS service and storage

Define a naming provider and register it in the Nest module that creates
resources. The example is a dependency-free provider object. Import it into
the module's `providers` array and inject `namingProvider.provide` where needed.

```ts
import { lexid } from '@wry-smile/lexid'

const namingProvider = {
  provide: Symbol('resource-name'),
  useValue: () => lexid(),
}
void namingProvider
```

Apply a database UNIQUE constraint to the identifier column. Retry only
collisions from that constraint, with a bounded attempt count.

```ts
import { lexid } from '@wry-smile/lexid'

async function createWorkspace(
  insert: (id: string) => Promise<void>,
  isIdentifierCollision: (error: unknown) => boolean,
): Promise<string> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const id = lexid()
    try {
      await insert(id)
      return id
    } catch (error) {
      if (!isIdentifierCollision(error) || attempt === 2) throw error
    }
  }
  throw new Error('Could not allocate workspace identifier')
}
void createWorkspace
```
