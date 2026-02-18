import {describe, expect, test, vi} from 'vitest';
import {render, type RenderResult} from 'vitest-browser-react';
import { createRoutesStub } from 'react-router';
import Hero from './Hero'


describe ('Hero', () => {
    test('image renders', async () => {
        //Arrange
        const Stub = createRoutesStub([
            {
                path: "/", 
                Component: () => <Hero/>,
            }
        ])

        //Act
        const rendered = await render (<Stub/>);

        //Assert
       // const component: HTMLElement = rendered.container;
        //expect(component).toBeTruthy();

        const component = rendered.getByAltText("People walking around at company day")
        await expect.element (component).toBeInTheDocument();
        await expect.element (component).toHaveAttribute("src");

    })

    test('text renders without error', async () => {
        //Arrange
        const Stub = createRoutesStub([
            {
                path: "/", 
                Component: () => <Hero/>,
            }
        ])

        //Act
        const rendered = await render (<Stub/>);

    
        //Assert
        const component = rendered.getByText("Welcome to")
        await expect.element (component).toBeInTheDocument();
    })

    test('button is interactable', async () => {
         //Arrange
        const Stub = createRoutesStub([
            {
                path: "/", 
                Component: () => <Hero/>,
            }
        ])

        //Act
        const rendered = await render (<Stub/>);
        const signUpBtn = rendered.getByRole('Button')
        await signUpBtn.click(); 

    })

    test('link is interactable', async () => {
         //Arrange
        const Stub = createRoutesStub([
            {
                path: "/", 
                Component: () => <Hero/>,
            }
        ])

        //Act
        const rendered = await render (<Stub/>);
        const signInLink = rendered.getByRole('Button')
        await signInLink.click(); 

    })
    

})