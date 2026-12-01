import neostandard from 'neostandard'

export default [
  { ignores: ['node_modules', 'dist', 'lib', 'lib-es6'] },
  ...neostandard({
    ts: true,
    env: ['browser', 'node', 'mocha']
  }),
  {
    rules: {
      'no-use-before-define': 'off',
      '@stylistic/padded-blocks': 'off',
      '@stylistic/semi': 'off'
    }
  }
]
