import{getState, patchState, signalStore, watchState, withComputed, withHooks, withMethods, withState} from '@ngrx/signals'
import { TodoItem } from './todos.model'
import { computed, effect } from '@angular/core'

 type todoFilter ='all'|'active'|'completed' ;
 const todoStoreKey ='ng_cookbook_todos'
type TodoState ={
    todos:TodoItem[]
    filterd:todoFilter
}
 const initialState: TodoState ={
    todos:[],
    filterd:'all',
 }
export const TodoStore = signalStore(
    {providedIn:'root'},
    withState(initialState),
    withComputed(({todos,filterd})=>({
        completedTodos:computed(()=> todos().filter((todoitem)=>{
            return todoitem.completed
        })
    ),
    filterTodos: computed(()=>{
        switch (filterd()) {
            case 'completed':
                return todos().filter((todoItem)=>{
                    return todoItem.completed
                });
            case 'active':

              return todos().filter((todoItem)=>{
                    return !todoItem.completed
                });
        
            default:
                return todos()
        }
    })
    })),
    withMethods((store)=>({
        addTodo(newTodoTitle:string){
           patchState(store,{
                todos:[{
                    title:newTodoTitle,
                    id:Date.now().toString(),
                    completed:false
                },...store.todos()]
           }) 
        },
        toggleTodo(todoId:string){
            patchState(store,{
                todos:store.todos().map(todoItem =>{
                   if (todoItem.id === todoId) {
                    return{
                        ...todoItem,
                        completed:!todoItem.completed
                    }
                   } 
                   return todoItem;
                })
            })
        },
        changeFilter(filterd:todoFilter){
            patchState(store,{
                filterd,
            })
        }

    })),
    withHooks({
        onInit(store) {
            const todosFromStorage =JSON.parse(localStorage.getItem(todoStoreKey)||'[]')
            patchState(store,{
                todos:todosFromStorage
            })
            effect(()=>{
                const state =getState(store);
                localStorage.setItem(todoStoreKey,JSON.stringify(state.todos))
            })
           
        },
    })

)